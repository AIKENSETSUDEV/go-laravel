package seeders

import (
	"context"

	laravel "go.laravel.com"

	"app/services"
)

var All = []laravel.Seeder{
	{Name: "superadmin", Run: superadmin},
}

func superadmin(ctx context.Context) error {
	return services.From(ctx).BootstrapSuperadmin(ctx)
}
