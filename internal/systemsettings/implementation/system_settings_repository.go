package implementation

import (
	"context"
	"errors"
	"fmt"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/internal/systemsettings/domain"
)

type SystemSettingsRepository struct{}

func (SystemSettingsRepository) Create(ctx context.Context, settings *domain.SystemSettings) error {
	settings.SettingKey = "system"
	if err := model.Create(ctx, settings); err != nil {
		if db.IsUniqueViolation(err) {
			return domain.ErrSystemSettingsAlreadyExist
		}

		return fmt.Errorf("persist system settings: %w", err)
	}

	return nil
}

func (SystemSettingsRepository) Get(ctx context.Context) (*domain.SystemSettings, error) {
	settings, err := model.Query[domain.SystemSettings]().WhereEq("setting_key", "system").First(ctx)
	if err != nil {
		if _, ok := errors.AsType[*db.NotFoundError](err); ok {
			return nil, nil
		}

		return nil, fmt.Errorf("query system settings: %w", err)
	}

	return &settings, nil
}

func (SystemSettingsRepository) Find(ctx context.Context, id int64) (*domain.SystemSettings, error) {
	settings, err := model.Find[domain.SystemSettings](ctx, id)
	if err != nil {
		if _, ok := errors.AsType[*db.NotFoundError](err); ok {
			return nil, domain.ErrSystemSettingsNotFound
		}

		return nil, fmt.Errorf("find system settings: %w", err)
	}

	return &settings, nil
}

func (SystemSettingsRepository) Save(ctx context.Context, settings *domain.SystemSettings) error {
	if err := model.Save(ctx, settings); err != nil {
		return fmt.Errorf("persist system settings changes: %w", err)
	}

	return nil
}

func (SystemSettingsRepository) Delete(ctx context.Context, settings *domain.SystemSettings) error {
	if err := model.Delete(ctx, settings); err != nil {
		if _, ok := errors.AsType[*db.NotFoundError](err); ok {
			return domain.ErrSystemSettingsNotFound
		}

		return fmt.Errorf("remove system settings: %w", err)
	}

	return nil
}
