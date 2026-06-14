export type * from './auth';
export type * from './games';
export type * from './navigation';
export type * from './ui';

export interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}
