package paging

type Page[T any] struct {
	Items        []T    `json:"items"`
	Page         int    `json:"page"`
	PerPage      int    `json:"per_page"`
	LastPage     int    `json:"last_page"`
	Total        int64  `json:"total"`
	PreviousPage int    `json:"previous_page"`
	NextPage     int    `json:"next_page"`
	Search       string `json:"search"`
}

func Normalize(page, perPage int) (int, int) {
	if page < 1 {
		page = 1
	}
	if perPage < 1 {
		perPage = 25
	}
	return page, perPage
}

func LastPage(total int64, perPage int) int {
	return max(1, int((total+int64(perPage)-1)/int64(perPage)))
}

func Build[T any](items []T, page, perPage int, total int64, search string) Page[T] {
	lastPage := LastPage(total, perPage)
	result := Page[T]{
		Items:    items,
		Page:     page,
		PerPage:  perPage,
		LastPage: lastPage,
		Total:    total,
		Search:   search,
	}
	if page > 1 {
		result.PreviousPage = page - 1
	}
	if page < lastPage {
		result.NextPage = page + 1
	}
	return result
}
