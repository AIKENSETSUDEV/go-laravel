package application

import (
	"context"

	"app/internal/role/domain"
)

type RoleRepository interface {
	List(context.Context) ([]domain.Role, error)
	ListPage(context.Context, int, int, string, *bool) ([]domain.Role, int64, error)
	Find(context.Context, int64) (*domain.Role, error)
	FindBySlug(context.Context, string) (*domain.Role, error)
	Lock(context.Context, int64) error
	Create(context.Context, *domain.Role) error
	Save(context.Context, *domain.Role) error
	Delete(context.Context, *domain.Role) error
	CountUsers(context.Context, string) (int64, error)
	RoleForUser(context.Context, int64) (string, error)
	LockSuperadmin(context.Context) error
	AssignUserRole(context.Context, int64, string) error
	CountSuperadmins(context.Context) (int64, error)
	IsSuperadmin(context.Context, int64) (bool, error)
}

type TransactionRunner interface {
	Run(context.Context, func(context.Context) error) error
}
