package services

import (
	"context"

	laravel "go.laravel.com"
	"go.laravel.com/config"

	sharedimplementation "app/internal/shared/implementation"
	systemsettingsapplication "app/internal/systemsettings/application"
	systemsettingsimplementation "app/internal/systemsettings/implementation"
	userapplication "app/internal/user/application"
	userimplementation "app/internal/user/implementation"
)

type Services struct {
	User           *userapplication.Service
	SystemSettings *systemsettingsapplication.SystemSettingsService
}

func New(env *config.Env, app *laravel.App) Services {
	clock := sharedimplementation.Clock{}

	return Services{
		User: userapplication.NewService(
			userimplementation.UserRepository{},
			sharedimplementation.PasswordHasher{},
			clock,
		),
		SystemSettings: systemsettingsapplication.NewSystemSettingsService(
			systemsettingsimplementation.SystemSettingsRepository{},
			clock,
		),
	}
}

func From(ctx context.Context) *Services {
	return laravel.ServicesOf[*Services](ctx)
}
