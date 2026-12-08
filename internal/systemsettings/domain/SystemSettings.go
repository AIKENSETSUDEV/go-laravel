package domain

import (
	"errors"
	"time"
)

var (
	ErrSystemNameRequired         = errors.New("system name is required")
	ErrLogoURLRequired            = errors.New("logo URL is required")
	ErrSystemSettingsAlreadyExist = errors.New("system settings already exist")
	ErrSystemSettingsNotFound     = errors.New("system settings not found")
)

type SystemSettings struct {
	ID         int64     `json:"id"`
	SettingKey string    `json:"-"`
	SystemName string    `json:"system_name"`
	LogoURL    string    `json:"logo_url"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
}
