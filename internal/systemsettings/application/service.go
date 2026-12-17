package application

import (
	"context"
	"fmt"
	"strings"

	"go.laravel.com/date"

	"app/internal/systemsettings/domain"
)

type SystemSettingsInput struct {
	SystemName     string
	LogoURL        string
	ColorPrimary   string
	ColorSecondary string
	ColorTertiary  string
	Timezone       string
}

type Service struct {
	store Store
}

func NewService() *Service {
	return &Service{}
}

func (s *Service) Create(ctx context.Context, input SystemSettingsInput) (*domain.SystemSettings, error) {
	input, err := normalize(input)
	if err != nil {
		return nil, err
	}

	existing, err := s.store.Get(ctx)
	if err != nil {
		return nil, fmt.Errorf("check existing system settings: %w", err)
	}
	if existing != nil {
		return nil, domain.ErrSystemSettingsAlreadyExist
	}

	now := date.Now(ctx)
	setting := &domain.SystemSettings{
		SystemName:     input.SystemName,
		LogoURL:        input.LogoURL,
		ColorPrimary:   input.ColorPrimary,
		ColorSecondary: input.ColorSecondary,
		ColorTertiary:  input.ColorTertiary,
		Timezone:       input.Timezone,
		CreatedAt:      now,
		UpdatedAt:      now,
	}
	if err := s.store.Create(ctx, setting); err != nil {
		return nil, fmt.Errorf("create system settings: %w", err)
	}

	return setting, nil
}

func (s *Service) Get(ctx context.Context) (*domain.SystemSettings, error) {
	settings, err := s.store.Get(ctx)
	if err != nil {
		return nil, fmt.Errorf("get system settings: %w", err)
	}
	return settings, nil
}

func (s *Service) Update(ctx context.Context, id int64, input SystemSettingsInput) (*domain.SystemSettings, error) {
	input, err := normalize(input)
	if err != nil {
		return nil, err
	}

	setting, err := s.store.Find(ctx, id)
	if err != nil {
		return nil, fmt.Errorf("find system settings for update: %w", err)
	}
	setting.SystemName = input.SystemName
	setting.LogoURL = input.LogoURL
	setting.ColorPrimary = input.ColorPrimary
	setting.ColorSecondary = input.ColorSecondary
	setting.ColorTertiary = input.ColorTertiary
	setting.Timezone = input.Timezone
	setting.UpdatedAt = date.Now(ctx)

	if err := s.store.Save(ctx, setting); err != nil {
		return nil, fmt.Errorf("update system settings: %w", err)
	}

	return setting, nil
}

func (s *Service) Delete(ctx context.Context, id int64) error {
	setting, err := s.store.Find(ctx, id)
	if err != nil {
		return fmt.Errorf("find system settings for deletion: %w", err)
	}

	if err := s.store.Delete(ctx, setting); err != nil {
		return fmt.Errorf("delete system settings: %w", err)
	}

	return nil
}

func normalize(input SystemSettingsInput) (SystemSettingsInput, error) {
	input.SystemName = strings.TrimSpace(input.SystemName)
	input.LogoURL = strings.TrimSpace(input.LogoURL)
	input.ColorPrimary = strings.ToUpper(strings.TrimSpace(input.ColorPrimary))
	input.ColorSecondary = strings.ToUpper(strings.TrimSpace(input.ColorSecondary))
	input.ColorTertiary = strings.ToUpper(strings.TrimSpace(input.ColorTertiary))
	input.Timezone = strings.TrimSpace(input.Timezone)

	if input.ColorPrimary == "" {
		input.ColorPrimary = domain.DefaultColorPrimary
	}
	if input.ColorSecondary == "" {
		input.ColorSecondary = domain.DefaultColorSecondary
	}
	if input.ColorTertiary == "" {
		input.ColorTertiary = domain.DefaultColorTertiary
	}
	if input.Timezone == "" {
		input.Timezone = domain.DefaultTimezone
	}

	if input.SystemName == "" {
		return SystemSettingsInput{}, domain.ErrSystemNameRequired
	}
	if input.LogoURL == "" {
		return SystemSettingsInput{}, domain.ErrLogoURLRequired
	}
	if !domain.ValidHexColor(input.ColorPrimary) || !domain.ValidHexColor(input.ColorSecondary) || !domain.ValidHexColor(input.ColorTertiary) {
		return SystemSettingsInput{}, domain.ErrInvalidColor
	}
	if !domain.ValidTimezone(input.Timezone) {
		return SystemSettingsInput{}, domain.ErrInvalidTimezone
	}

	return input, nil
}
