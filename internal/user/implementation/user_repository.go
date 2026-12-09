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

func (UserRepository) Save(ctx context.Context, user *domain.User) error {
	if err := model.Save(ctx, user); err != nil {
		return fmt.Errorf("persist user changes: %w", err)
	}

	return nil
}

func (UserRepository) List(ctx context.Context, offset, limit int, search, role string) ([]domain.User, int64, error) {
	query := model.Query[domain.User]()
	if search != "" {
		pattern := "%" + search + "%"
		query = query.WhereGroup(func(q *model.Builder[domain.User]) *model.Builder[domain.User] {
			return q.WhereLike("name", pattern, false).OrWhereLike("email", pattern, false)
		})
	}
	if role != "" {
		query = query.WhereEq("role", role)
	}

	count, err := query.Count(ctx)
	if err != nil {
		return nil, 0, fmt.Errorf("count users: %w", err)
	}

	users, err := query.OrderBy("name").OrderBy("id").Offset(offset).Limit(limit).Get(ctx)
	if err != nil {
		return nil, 0, fmt.Errorf("query users: %w", err)
	}

	return users, int64(count), nil
}

func (UserRepository) Find(ctx context.Context, id int64) (*domain.User, error) {
	user, err := model.Find[domain.User](ctx, id)
	if err != nil {
		if _, ok := errors.AsType[*db.NotFoundError](err); ok {
			return nil, domain.ErrUserNotFound
		}

		return nil, fmt.Errorf("find user: %w", err)
	}

	return &user, nil
}

func (UserRepository) Delete(ctx context.Context, user *domain.User) error {
	if err := model.Delete(ctx, user); err != nil {
		return fmt.Errorf("remove user: %w", err)
	}

	return nil
}
