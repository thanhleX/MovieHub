import {
  buildCursorResult,
  buildPaginationMeta,
  getPaginationSkipTake,
} from './pagination.helper';

describe('pagination.helper', () => {
  it('computes skip and take safely', () => {
    expect(getPaginationSkipTake(2, 20)).toEqual({ skip: 20, take: 20, page: 2, limit: 20 });
    expect(getPaginationSkipTake(0, 500)).toEqual({ skip: 0, take: 100, page: 1, limit: 100 });
  });

  it('builds pagination meta accurately', () => {
    expect(buildPaginationMeta(2, 10, 25)).toEqual({
      page: 2,
      limit: 10,
      totalItems: 25,
      totalPages: 3,
      hasNextPage: true,
      hasPrevPage: true,
    });
  });

  it('builds cursor result with hasMore flag', () => {
    const items = [{ id: '1' }, { id: '2' }, { id: '3' }];
    expect(buildCursorResult(items, 2)).toEqual({
      items: [{ id: '1' }, { id: '2' }],
      meta: { nextCursor: '2', hasMore: true, limit: 2 },
    });
  });
});
