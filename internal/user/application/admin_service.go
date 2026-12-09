package application

import (
	"context"
	"fmt"

	"app/internal/user/domain"
)

type AdminService struct {
	users AdminUserRepository
	roles UserRoleGuard
	tx    TransactionRunner
}

type UserPage struct {
	Users        []domain.User `json:"users"`
	Page         int           `json:"page"`
	PerPage      int           `json:"per_page"`
	LastPage     int           `json:"last_page"`
	Total        int64         `json:"total"`
	PreviousPage int           `json:"previous_page"`
	NextPage     int           `json:"next_page"`
	Search       string        `json:"search"`
	Role         string        `json:"role"`
}

func NewAdminService(users AdminUserRepository, roles UserRoleGuard, tx TransactionRunner) *AdminService {
	return &AdminService{users: users, roles: roles, tx: tx}
}

func (s *AdminService) List(ctx context.Context, page int, search, role string) (UserPage, error) {
	const perPage = 25
	if page < 1 {
		page = 1
	}

	users, count, err := s.users.List(ctx, (page-1)*perPage, perPage, search, role)
	if err != nil {
		return UserPage{}, fmt.Errorf("list users: %w", err)
	}
	lastPage := max(1, int((count+perPage-1)/perPage))
	if page > lastPage {
		page = lastPage
		users, count, err = s.users.List(ctx, (page-1)*perPage, perPage, search, role)
		if err != nil {
			return UserPage{}, fmt.Errorf("list users: %w", err)
		}
	}

	result := UserPage{
		Users:    users,
		Page:     page,
		PerPage:  perPage,
		LastPage: lastPage,
		Total:    count,
		Search:   search,
		Role:     role,
	}
	if page > 1 {
		result.PreviousPage = page - 1
	}
	if page < lastPage {
		result.NextPage = page + 1
	}

	return result, nil
}

func (s *AdminService) Delete(ctx context.Context, actorID, userID int64) error {
	if actorID == userID {
		return domain.ErrCannotDeleteSelf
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
				return fmt.Errorf("Final one superadmin cannot be deleted")
				// return domain.ErrLastSuperadmin
			}
		}

		if err := s.users.Delete(ctx, user); err != nil {
			return fmt.Errorf("delete user: %w", err)
		}

		return nil
	})
}
