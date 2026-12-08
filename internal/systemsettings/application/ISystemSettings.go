package application

import (
	"context"

	"app/internal/systemsettings/domain"
)

type SystemSettingsRepository interface {
	Create(context.Context, *domain.SystemSettings) error
	Get(context.Context) (*domain.SystemSettings, error)
	Find(context.Context, int64) (*domain.SystemSettings, error)
	Save(context.Context, *domain.SystemSettings) error
	Delete(context.Context, *domain.SystemSettings) error
}
