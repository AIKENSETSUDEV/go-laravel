package migrations

import (
	"context"

	"go.laravel.com/model"

	"app/internal/role/domain"
)

func seedSystemRoles(ctx context.Context) error {
	roles := []domain.Role{
		{Name: "Superadmin", Slug: domain.SuperadminSlug, IsSystem: true},
		{Name: "User", Slug: domain.DefaultUserSlug, IsSystem: true},
	}

	for i := range roles {
		if err := model.Create(ctx, &roles[i]); err != nil {
			return err
		}
	}

	return nil
}
