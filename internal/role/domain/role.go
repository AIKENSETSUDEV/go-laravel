package domain

import (
	"errors"
	"time"
)

const (
	SuperadminSlug  = "superadmin"
	DefaultUserSlug = "user"
)

var (
	ErrRoleNotFound     = errors.New("role not found")
	ErrRoleSlugTaken    = errors.New("role slug is already in use")
	ErrInvalidRoleSlug  = errors.New("role slug must contain lowercase letters, numbers, and single hyphens")
	ErrReservedRoleSlug = errors.New("role slug is reserved")
	ErrRoleNameRequired = errors.New("role name is required")
	ErrSystemRole       = errors.New("system roles cannot be changed or deleted")
	ErrRoleHasUsers     = errors.New("role is assigned to users")
	ErrLastSuperadmin   = errors.New("cannot remove the last superadmin")
	ErrUserNotFound     = errors.New("user not found")
)

type Role struct {
	ID          int64     `json:"id"`
	Name        string    `json:"name"`
	Slug        string    `json:"slug"`
	Description string    `json:"description"`
	IsSystem    bool      `json:"is_system"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}
