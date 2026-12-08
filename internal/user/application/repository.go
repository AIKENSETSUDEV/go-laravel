package application

import (
	"context"

	"app/internal/user/domain"
)

type UserRepository interface {
	FindByEmail(context.Context, string) (*domain.User, error)
	Create(context.Context, *domain.User) error
}
