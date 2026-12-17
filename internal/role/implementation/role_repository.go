package implementation

import (
	"context"
	"errors"
	"fmt"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/internal/role/domain"
	userdomain "app/internal/user/domain"
)

type RoleRepository struct{}

func (RoleRepository) List(ctx context.Context) ([]domain.Role, error) {
	roles, err := model.Query[domain.Role]().OrderBy("name").OrderBy("id").Get(ctx)
	if err != nil {
		return nil, fmt.Errorf("query roles: %w", err)
	}

	return roles, nil
}

func (RoleRepository) ListPage(ctx context.Context, offset, limit int, search string, isSystem *bool) ([]domain.Role, int64, error) {
	query := model.Query[domain.Role]()
	if search != "" {
		pattern := "%" + search + "%"
		query = query.WhereGroup(func(q *model.Builder[domain.Role]) *model.Builder[domain.Role] {
			return q.WhereLike("name", pattern, false).
				OrWhereLike("slug", pattern, false).
				OrWhereLike("description", pattern, false)
		})
	}
	if isSystem != nil {
		query = query.WhereEq("is_system", *isSystem)
	}

	count, err := query.Count(ctx)
	if err != nil {
		return nil, 0, fmt.Errorf("count roles: %w", err)
	}

	roles, err := query.OrderBy("name").OrderBy("id").Offset(offset).Limit(limit).Get(ctx)
	if err != nil {
		return nil, 0, fmt.Errorf("query roles: %w", err)
	}

	return roles, int64(count), nil
}

func (RoleRepository) Find(ctx context.Context, id int64) (*domain.Role, error) {
	role, err := model.Find[domain.Role](ctx, id)
	if err != nil {
		if _, ok := errors.AsType[*db.NotFoundError](err); ok {
			return nil, domain.ErrRoleNotFound
		}

		return nil, fmt.Errorf("find role: %w", err)
	}

	return &role, nil
}

func (RoleRepository) FindBySlug(ctx context.Context, slug string) (*domain.Role, error) {
	role, err := model.Query[domain.Role]().WhereEq("slug", slug).First(ctx)
	if err != nil {
		if _, ok := errors.AsType[*db.NotFoundError](err); ok {
			return nil, domain.ErrRoleNotFound
		}

		return nil, fmt.Errorf("find role by slug: %w", err)
	}

	return &role, nil
}

func (RoleRepository) Lock(ctx context.Context, id int64) error {
	_, err := model.Query[domain.Role]().WhereEq("id", id).LockForUpdate().First(ctx)
	if err != nil {
		if _, ok := errors.AsType[*db.NotFoundError](err); ok {
			return domain.ErrRoleNotFound
		}

		return fmt.Errorf("lock role: %w", err)
	}

	return nil
}

func (RoleRepository) Create(ctx context.Context, role *domain.Role) error {
	if err := model.Create(ctx, role); err != nil {
		if db.IsUniqueViolation(err) {
			return domain.ErrRoleSlugTaken
		}

		return fmt.Errorf("persist role: %w", err)
	}

	return nil
}

func (RoleRepository) Save(ctx context.Context, role *domain.Role) error {
	if err := model.Save(ctx, role); err != nil {
		return fmt.Errorf("persist role changes: %w", err)
	}

	return nil
}

func (RoleRepository) Delete(ctx context.Context, role *domain.Role) error {
	if err := model.Delete(ctx, role); err != nil {
		return fmt.Errorf("remove role: %w", err)
	}

	return nil
}

func (RoleRepository) CountUsers(ctx context.Context, slug string) (int64, error) {
	count, err := db.Table("users").WhereEq("role", slug).Count(ctx)
	if err != nil {
		return 0, fmt.Errorf("count users by role: %w", err)
	}

	return int64(count), nil
}

func (RoleRepository) RoleForUser(ctx context.Context, userID int64) (string, error) {
	slug, err := db.Table("users").WhereEq("id", userID).Value[string](ctx, "role")
	if err != nil {
		if _, ok := errors.AsType[*db.NotFoundError](err); ok {
			return "", userdomain.ErrUserNotFound
		}

		return "", fmt.Errorf("query user role: %w", err)
	}

	return slug, nil
}

func (RoleRepository) LockSuperadmin(ctx context.Context) error {
	_, err := model.Query[domain.Role]().
		WhereEq("slug", domain.SuperadminSlug).
		LockForUpdate().
		First(ctx)
	if err != nil {
		return fmt.Errorf("lock superadmin role row: %w", err)
	}

	return nil
}

func (RoleRepository) AssignUserRole(ctx context.Context, userID int64, slug string) error {
	updated, err := db.Table("users").
		WhereEq("id", userID).
		Update(ctx, db.Values{"role": slug})
	if err != nil {
		return fmt.Errorf("update user role: %w", err)
	}
	if updated == 0 {
		return userdomain.ErrUserNotFound
	}

	return nil
}

func (RoleRepository) CountSuperadmins(ctx context.Context) (int64, error) {
	count, err := db.Table("users").WhereEq("role", domain.SuperadminSlug).Count(ctx)
	if err != nil {
		return 0, fmt.Errorf("count superadmin users: %w", err)
	}

	return int64(count), nil
}

func (r RoleRepository) IsSuperadmin(ctx context.Context, userID int64) (bool, error) {
	slug, err := r.RoleForUser(ctx, userID)
	if err != nil {
		return false, err
	}

	return slug == domain.SuperadminSlug, nil
}
