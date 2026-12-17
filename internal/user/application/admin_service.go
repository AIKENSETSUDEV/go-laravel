package application

import (
	"context"
	"fmt"

	"app/internal/role/domain"
	"app/internal/shared"
	"app/internal/shared/paging"
	userdomain "app/internal/user/domain"
)

type AdminService struct {
	users Store
	roles UserRoleGuard
	tx    shared.TransactionRunner
}

type UserRoleGuard interface {
	LockSuperadmin(context.Context) error
	IsSuperadmin(context.Context, int64) (bool, error)
	CountSuperadmins(context.Context) (int64, error)
}

type UserPage struct {
	Users        []userdomain.User `json:"users"`
	Page         int               `json:"page"`
	PerPage      int               `json:"per_page"`
	LastPage     int               `json:"last_page"`
	Total        int64             `json:"total"`
	PreviousPage int               `json:"previous_page"`
	NextPage     int               `json:"next_page"`
	Search       string            `json:"search"`
	Role         string            `json:"role"`
}

func NewAdminService(roles UserRoleGuard, tx shared.TransactionRunner) *AdminService {
	return &AdminService{roles: roles, tx: tx}
}

func (s *AdminService) List(ctx context.Context, page int, search, role string) (UserPage, error) {
	const perPage = 25
	page, _ = paging.Normalize(page, perPage)

	users, count, err := s.users.List(ctx, (page-1)*perPage, perPage, search, role)
	if err != nil {
		return UserPage{}, fmt.Errorf("list users: %w", err)
	}
	lastPage := paging.LastPage(count, perPage)
	if page > lastPage {
		page = lastPage
		users, count, err = s.users.List(ctx, (page-1)*perPage, perPage, search, role)
		if err != nil {
			return UserPage{}, fmt.Errorf("list users: %w", err)
		}
	}

	meta := paging.Build(users, page, perPage, count, search)
	return UserPage{
		Users:        meta.Items,
		Page:         meta.Page,
		PerPage:      meta.PerPage,
		LastPage:     meta.LastPage,
		Total:        meta.Total,
		PreviousPage: meta.PreviousPage,
		NextPage:     meta.NextPage,
		Search:       meta.Search,
		Role:         role,
	}, nil
}

func (s *AdminService) Delete(ctx context.Context, actorID, userID int64) error {
	if actorID == userID {
		return userdomain.ErrCannotDeleteSelf
	}

	return s.tx.Run(ctx, func(ctx context.Context) error {
		if err := s.roles.LockSuperadmin(ctx); err != nil {
			return fmt.Errorf("lock superadmin role: %w", err)
		}

		user, err := s.users.Find(ctx, userID)
		if err != nil {
			return fmt.Errorf("find user for deletion: %w", err)
		}

		isSuperadmin, err := s.roles.IsSuperadmin(ctx, user.ID)
		if err != nil {
			return fmt.Errorf("check user role: %w", err)
		}
		if isSuperadmin {
			count, err := s.roles.CountSuperadmins(ctx)
			if err != nil {
				return fmt.Errorf("count superadmins: %w", err)
			}
			if count <= 1 {
				return domain.ErrLastSuperadmin
			}
		}

		if err := s.users.Delete(ctx, user); err != nil {
			return fmt.Errorf("delete user: %w", err)
		}

		return nil
	})
}
