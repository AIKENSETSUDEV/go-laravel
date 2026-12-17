package shared

import (
	"context"

	"go.laravel.com/db"
)

type TransactionRunner interface {
	Run(context.Context, func(context.Context) error) error
}

type Transaction struct{}

func (Transaction) Run(ctx context.Context, run func(context.Context) error) error {
	return db.Transaction(ctx, run)
}
