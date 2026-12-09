package application

import (
	"context"

	"app/internal/user/domain"
)

type UserRepository interface {
	FindByEmail(context.Context, string) (*domain.User, error)
	Create(context.Context, *domain.User) error
	Save(context.Context, *domain.User) error
}

type AdminUserRepository interface {
	List(context.Context, int, int, string, string) ([]domain.User, int64, error)
	Find(context.Context, int64) (*domain.User, error)
	Delete(context.Context, *domain.User) error
}

type UserRoleGuard interface {
	LockSuperadmin(context.Context) error
	IsSuperadmin(context.Context, int64) (bool, error)
	CountSuperadmins(context.Context) (int64, error)
}

type TransactionRunner interface {
	Run(context.Context, func(context.Context) error) error
}
