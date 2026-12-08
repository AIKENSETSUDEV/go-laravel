package application

import (
	"context"
	"fmt"
	"strings"

	"app/internal/shared/application"
	"app/internal/systemsettings/domain"
)

type SystemSettingsInput struct {
	SystemName string
	LogoURL    string
}

type SystemSettingsService struct {
	repository SystemSettingsRepository
	clock      application.Clock
}

func NewSystemSettingsService(repository SystemSettingsRepository, clock application.Clock) *SystemSettingsService {
	return &SystemSettingsService{repository: repository, clock: clock}
}

func (s *SystemSettingsService) Create(ctx context.Context, input SystemSettingsInput) (*domain.SystemSettings, error) {
	input, err := normalize(input)
	if err != nil {
		return nil, err
	}

	existing, err := s.repository.Get(ctx)
	if err != nil {
		return nil, fmt.Errorf("check existing system settings: %w", err)
	}
	if existing != nil {
		return nil, domain.ErrSystemSettingsAlreadyExist
	}

	now := s.clock.Now(ctx)
	setting := &domain.SystemSettings{
		SystemName: input.SystemName,
		LogoURL:    input.LogoURL,
		CreatedAt:  now,
		UpdatedAt:  now,
	}
	if err := s.repository.Create(ctx, setting); err != nil {
		return nil, fmt.Errorf("create system settings: %w", err)
	}

	return setting, nil
}

func (s *SystemSettingsService) Get(ctx context.Context) (*domain.SystemSettings, error) {
	settings, err := s.repository.Get(ctx)
	if err != nil {
		return nil, fmt.Errorf("get system settings: %w", err)
	}
	return settings, nil
}

func (s *SystemSettingsService) Update(ctx context.Context, id int64, input SystemSettingsInput) (*domain.SystemSettings, error) {
	input, err := normalize(input)
	if err != nil {
		return nil, err
	}

	setting, err := s.repository.Find(ctx, id)
	if err != nil {
		return nil, fmt.Errorf("find system settings for update: %w", err)
	}
	setting.SystemName = input.SystemName
	setting.LogoURL = input.LogoURL
	setting.UpdatedAt = s.clock.Now(ctx)

	if err := s.repository.Save(ctx, setting); err != nil {
		return nil, fmt.Errorf("update system settings: %w", err)
	}

	return setting, nil
}

func (s *SystemSettingsService) Delete(ctx context.Context, id int64) error {
	setting, err := s.repository.Find(ctx, id)
	if err != nil {
		return fmt.Errorf("find system settings for deletion: %w", err)
	}

	if err := s.repository.Delete(ctx, setting); err != nil {
		return fmt.Errorf("delete system settings: %w", err)
	}

	return nil
}

func normalize(input SystemSettingsInput) (SystemSettingsInput, error) {
	input.SystemName = strings.TrimSpace(input.SystemName)
	input.LogoURL = strings.TrimSpace(input.LogoURL)

	if input.SystemName == "" {
		return SystemSettingsInput{}, domain.ErrSystemNameRequired
	}
	if input.LogoURL == "" {
		return SystemSettingsInput{}, domain.ErrLogoURLRequired
	}

	return input, nil
}
