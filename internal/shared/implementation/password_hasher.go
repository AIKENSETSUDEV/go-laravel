package implementation

import (
	"context"

	"go.laravel.com/hash"
)

type PasswordHasher struct{}

func (PasswordHasher) Hash(ctx context.Context, password string) (string, error) {
	hashed, err := hash.From(ctx).Make(password)
	if err != nil {
		return "", err
	}

	return hashed, nil
}

func (PasswordHasher) CheckLogin(ctx context.Context, password, hashed string) bool {
	return hash.From(ctx).CheckLogin(password, hashed)
}
