package services

import (
	"context"
	"errors"
	"fmt"
	netmail "net/mail"
	"strings"

	laravel "go.laravel.com"
	"go.laravel.com/config"

	roleapplication "app/internal/role/application"
	roleimplementation "app/internal/role/implementation"
	"app/internal/shared"
	systemsettingsapplication "app/internal/systemsettings/application"
	userapplication "app/internal/user/application"
)

type Services struct {
	User           *userapplication.Service
	UserAdmin      *userapplication.AdminService
	Roles          *roleapplication.Service
	SystemSettings *systemsettingsapplication.Service
	bootstrapAdmin userapplication.BootstrapSuperadminInput
}

func New(env *config.Env, app *laravel.App) Services {
	roleRepository := roleimplementation.RoleRepository{}
	transaction := shared.Transaction{}

	return Services{
		User:      userapplication.NewService(),
		UserAdmin: userapplication.NewAdminService(roleRepository, transaction),
		Roles:     roleapplication.NewService(roleRepository, transaction),
		SystemSettings: systemsettingsapplication.NewService(),
		bootstrapAdmin: userapplication.BootstrapSuperadminInput{
			Name:     env.String("SUPERADMIN_NAME", ""),
			Email:    env.String("SUPERADMIN_EMAIL", ""),
			Password: env.String("SUPERADMIN_PASSWORD", ""),
		},
	}
}

func (s *Services) BootstrapSuperadmin(ctx context.Context) error {
	input := s.bootstrapAdmin
	if strings.TrimSpace(input.Name) == "" || strings.TrimSpace(input.Email) == "" || strings.TrimSpace(input.Password) == "" {
		return errors.New("SUPERADMIN_NAME, SUPERADMIN_EMAIL, and SUPERADMIN_PASSWORD must be set before seeding")
	}
	email := strings.TrimSpace(input.Email)
	parsedEmail, err := netmail.ParseAddress(email)
	if err != nil || parsedEmail.Address != email {
		return errors.New("SUPERADMIN_EMAIL must be a valid email address")
	}
	if len([]rune(input.Password)) < 8 {
		return errors.New("SUPERADMIN_PASSWORD must be at least 8 characters")
	}

	if err := s.User.BootstrapSuperadmin(ctx, input); err != nil {
		return fmt.Errorf("bootstrap superadmin: %w", err)
	}

	return nil
}

func From(ctx context.Context) *Services {
	return laravel.ServicesOf[*Services](ctx)
}
