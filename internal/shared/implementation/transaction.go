package implementation

import (
	"context"

	"go.laravel.com/db"
)

type Transaction struct{}

func (Transaction) Run(ctx context.Context, run func(context.Context) error) error {
	return db.Transaction(ctx, run)
}
