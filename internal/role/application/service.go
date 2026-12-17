package application

import (
	"context"
	"fmt"
	"regexp"
	"strings"

	"app/internal/role/domain"
	"app/internal/shared"
	"app/internal/shared/paging"
)

var slugPattern = regexp.MustCompile(`^[a-z0-9]+(?:-[a-z0-9]+)*$`)

type RoleInput struct {
	Name        string
	Slug        string
	Description string
}

type RolePage struct {
	Roles        []domain.Role `json:"roles"`
	Page         int           `json:"page"`
	PerPage      int           `json:"per_page"`
	LastPage     int           `json:"last_page"`
	Total        int64         `json:"total"`
	PreviousPage int           `json:"previous_page"`
	NextPage     int           `json:"next_page"`
	Search       string        `json:"search"`
	Type         string        `json:"type"`
}

type Service struct {
	roles RoleRepository
	tx    shared.TransactionRunner
}

func NewService(roles RoleRepository, tx shared.TransactionRunner) *Service {
	return &Service{roles: roles, tx: tx}
}

func (s *Service) List(ctx context.Context) ([]domain.Role, error) {
	roles, err := s.roles.List(ctx)
	if err != nil {
		return nil, fmt.Errorf("list roles: %w", err)
	}

	return roles, nil
}

func (s *Service) ListPage(ctx context.Context, page int, search, roleType string) (RolePage, error) {
	const perPage = 25
	page, _ = paging.Normalize(page, perPage)

	var isSystem *bool
	switch roleType {
	case "system":
		value := true
		isSystem = &value
	case "custom":
		value := false
		isSystem = &value
	}

	roles, count, err := s.roles.ListPage(ctx, (page-1)*perPage, perPage, search, isSystem)
	if err != nil {
		return RolePage{}, fmt.Errorf("list roles page: %w", err)
	}
	lastPage := paging.LastPage(count, perPage)
	if page > lastPage {
		page = lastPage
		roles, count, err = s.roles.ListPage(ctx, (page-1)*perPage, perPage, search, isSystem)
		if err != nil {
			return RolePage{}, fmt.Errorf("list roles page: %w", err)
		}
	}

	meta := paging.Build(roles, page, perPage, count, search)
	return RolePage{
		Roles:        meta.Items,
		Page:         meta.Page,
		PerPage:      meta.PerPage,
		LastPage:     meta.LastPage,
		Total:        meta.Total,
		PreviousPage: meta.PreviousPage,
		NextPage:     meta.NextPage,
		Search:       meta.Search,
		Type:         roleType,
	}, nil
}

func (s *Service) Create(ctx context.Context, input RoleInput) (*domain.Role, error) {
	input, err := normalize(input, true)
	if err != nil {
		return nil, err
	}
	if input.Slug == domain.SuperadminSlug || input.Slug == domain.DefaultUserSlug {
		return nil, domain.ErrReservedRoleSlug
	}

	role := &domain.Role{
		Name:        input.Name,
		Slug:        input.Slug,
		Description: input.Description,
	}
	if err := s.roles.Create(ctx, role); err != nil {
		return nil, fmt.Errorf("create role: %w", err)
	}

	return role, nil
}

func (s *Service) Update(ctx context.Context, id int64, input RoleInput) (*domain.Role, error) {
	input, err := normalize(input, false)
	if err != nil {
		return nil, err
	}

	role, err := s.roles.Find(ctx, id)
	if err != nil {
		return nil, fmt.Errorf("find role for update: %w", err)
	}
	if role.IsSystem {
		return nil, domain.ErrSystemRole
	}

	role.Name = input.Name
	role.Description = input.Description
	if err := s.roles.Save(ctx, role); err != nil {
		return nil, fmt.Errorf("update role: %w", err)
	}

	return role, nil
}

func (s *Service) Delete(ctx context.Context, id int64) error {
	return s.tx.Run(ctx, func(ctx context.Context) error {
		if err := s.roles.Lock(ctx, id); err != nil {
			return fmt.Errorf("lock role for deletion: %w", err)
		}

		role, err := s.roles.Find(ctx, id)
		if err != nil {
			return fmt.Errorf("find role for deletion: %w", err)
		}
		if role.IsSystem {
			return domain.ErrSystemRole
		}

		count, err := s.roles.CountUsers(ctx, role.Slug)
		if err != nil {
			return fmt.Errorf("count users assigned to role: %w", err)
		}
		if count > 0 {
			return domain.ErrRoleHasUsers
		}
		if err := s.roles.Delete(ctx, role); err != nil {
			return fmt.Errorf("delete role: %w", err)
		}

		return nil
	})
}

func (s *Service) AssignUserRole(ctx context.Context, userID int64, slug string) error {
	slug = strings.TrimSpace(slug)

	return s.tx.Run(ctx, func(ctx context.Context) error {
		if err := s.roles.LockSuperadmin(ctx); err != nil {
			return fmt.Errorf("lock superadmin role: %w", err)
		}

		target, err := s.roles.FindBySlug(ctx, slug)
		if err != nil {
			return fmt.Errorf("find target role: %w", err)
		}
		if err := s.roles.Lock(ctx, target.ID); err != nil {
			return fmt.Errorf("lock target role: %w", err)
		}
		target, err = s.roles.Find(ctx, target.ID)
		if err != nil {
			return fmt.Errorf("reload target role: %w", err)
		}
		current, err := s.roles.RoleForUser(ctx, userID)
		if err != nil {
			return fmt.Errorf("find user's current role: %w", err)
		}

		if current == domain.SuperadminSlug && target.Slug != domain.SuperadminSlug {
			count, err := s.roles.CountSuperadmins(ctx)
			if err != nil {
				return fmt.Errorf("count superadmins: %w", err)
			}
			if count <= 1 {
				return domain.ErrLastSuperadmin
			}
		}
		if current == target.Slug {
			return nil
		}

		if err := s.roles.AssignUserRole(ctx, userID, target.Slug); err != nil {
			return fmt.Errorf("assign user role: %w", err)
		}

		return nil
	})
}

func (s *Service) IsSuperadmin(ctx context.Context, userID int64) (bool, error) {
	slug, err := s.roles.RoleForUser(ctx, userID)
	if err != nil {
		return false, fmt.Errorf("find user role: %w", err)
	}

	return slug == domain.SuperadminSlug, nil
}

func normalize(input RoleInput, includeSlug bool) (RoleInput, error) {
	input.Name = strings.TrimSpace(input.Name)
	input.Description = strings.TrimSpace(input.Description)
	input.Slug = strings.TrimSpace(input.Slug)

	if input.Name == "" {
		return RoleInput{}, domain.ErrRoleNameRequired
	}
	if includeSlug && !slugPattern.MatchString(input.Slug) {
		return RoleInput{}, domain.ErrInvalidRoleSlug
	}

	return input, nil
}
