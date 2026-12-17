package domain

import (
	"errors"
	"regexp"
	"time"
)

var (
	ErrSystemNameRequired         = errors.New("system name is required")
	ErrLogoURLRequired            = errors.New("logo URL is required")
	ErrColorRequired              = errors.New("theme colors are required")
	ErrInvalidColor               = errors.New("theme colors must be hex values like #2F6FED")
	ErrTimezoneRequired           = errors.New("timezone is required")
	ErrInvalidTimezone            = errors.New("timezone must be a valid IANA name")
	ErrSystemSettingsAlreadyExist = errors.New("system settings already exist")
	ErrSystemSettingsNotFound     = errors.New("system settings not found")
)

var hexColorPattern = regexp.MustCompile(`(?i)^#[0-9a-f]{6}$`)

const (
	DefaultColorPrimary   = "#5D87FF"
	DefaultColorSecondary = "#2A3547"
	DefaultColorTertiary  = "#FFAE1F"
	DefaultTimezone       = "UTC"
)

type SystemSettings struct {
	ID             int64     `json:"id"`
	SettingKey     string    `json:"-"`
	SystemName     string    `json:"system_name"`
	LogoURL        string    `json:"logo_url"`
	ColorPrimary   string    `json:"color_primary"`
	ColorSecondary string    `json:"color_secondary"`
	ColorTertiary  string    `json:"color_tertiary"`
	Timezone       string    `json:"timezone"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}

func ValidHexColor(value string) bool {
	return hexColorPattern.MatchString(value)
}

func ValidTimezone(value string) bool {
	if value == "" {
		return false
	}
	_, err := time.LoadLocation(value)
	return err == nil
}
