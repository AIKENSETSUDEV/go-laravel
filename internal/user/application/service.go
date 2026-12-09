package application

import (
	"context"
	"fmt"
	"strings"

	"app/internal/shared/application"
	"app/internal/user/domain"
)

type Service struct {
	users    UserRepository
	password application.PasswordHasher
	clock    application.Clock
}

type RegisterInput struct {
	Name     string
	Email    string
	Password string
}

type LoginInput struct {
	Email    string
	Password string
}

type BootstrapSuperadminInput struct {
	Name     string
	Email    string
	Password string
}

func NewService(users UserRepository, password application.PasswordHasher, clock application.Clock) *Service {
	return &Service{users: users, password: password, clock: clock}
}

func (s *Service) Register(ctx context.Context, input RegisterInput) (*domain.User, error) {
	email := strings.ToLower(strings.TrimSpace(input.Email))

	existing, err := s.users.FindByEmail(ctx, email)
	if err != nil {
		return nil, fmt.Errorf("find user by email: %w", err)
	}
	if existing != nil {
		return nil, domain.ErrEmailTaken
	}

	hashed, err := s.password.Hash(ctx, input.Password)
	if err != nil {
		return nil, fmt.Errorf("hash password: %w", err)
	}

	now := s.clock.Now(ctx)
	user := &domain.User{
		Name:      input.Name,
		Email:     email,
		Role:      "user",
		Password:  hashed,
		CreatedAt: now,
		UpdatedAt: now,
	}
	if err := s.users.Create(ctx, user); err != nil {
		return nil, fmt.Errorf("create user: %w", err)
	}

	return user, nil
}

func (s *Service) BootstrapSuperadmin(ctx context.Context, input BootstrapSuperadminInput) error {
	email := strings.ToLower(strings.TrimSpace(input.Email))
	name := strings.TrimSpace(input.Name)

	user, err := s.users.FindByEmail(ctx, email)
	if err != nil {
		return fmt.Errorf("find bootstrap superadmin: %w", err)
	}
	if user != nil {
		user.Role = "superadmin"
		user.Name = name
		if err := s.users.Save(ctx, user); err != nil {
			return fmt.Errorf("promote bootstrap superadmin: %w", err)
		}

		return nil
	}

	hashed, err := s.password.Hash(ctx, input.Password)
	if err != nil {
		return fmt.Errorf("hash bootstrap superadmin password: %w", err)
	}
	now := s.clock.Now(ctx)
	user = &domain.User{
		Name:      name,
		Email:     email,
		Role:      "superadmin",
		Password:  hashed,
		CreatedAt: now,
		UpdatedAt: now,
	}
	if err := s.users.Create(ctx, user); err != nil {
		return fmt.Errorf("create bootstrap superadmin: %w", err)
	}

	return nil
}

func (s *Service) Login(ctx context.Context, input LoginInput) (*domain.User, error) {
	email := strings.ToLower(strings.TrimSpace(input.Email))

	user, err := s.users.FindByEmail(ctx, email)
	if err != nil {
		return nil, fmt.Errorf("find user by email: %w", err)
	}

	hashed := ""
	if user != nil {
		hashed = user.Password
	}
	if !s.password.CheckLogin(ctx, input.Password, hashed) {
		return nil, domain.ErrInvalidCredentials
	}

	return user, nil
}
