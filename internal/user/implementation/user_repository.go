package implementation

import (
	"context"
	"errors"
	"fmt"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/internal/user/domain"
)

type UserRepository struct{}

func (UserRepository) FindByEmail(ctx context.Context, email string) (*domain.User, error) {
	user, err := model.Query[domain.User]().Where("email", "=", email).First(ctx)
	if err != nil {
		if _, ok := errors.AsType[*db.NotFoundError](err); ok {
			return nil, nil
		}

		return nil, fmt.Errorf("query user by email: %w", err)
	}

	return &user, nil
}

func (UserRepository) Create(ctx context.Context, user *domain.User) error {
	if err := model.Create(ctx, user); err != nil {
		if db.IsUniqueViolation(err) {
			return domain.ErrEmailTaken
		}

		return fmt.Errorf("persist user: %w", err)
	}

	return nil
}
