import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';

import { OrphanImageSweeper } from './orphan-image-sweeper.service';
import { ProductImageStorage } from './product-image-storage.service';

async function setup(rows: unknown) {
  const query = jest.fn().mockResolvedValue(rows);
  const remove = jest.fn().mockResolvedValue(undefined);
  const moduleRef = await Test.createTestingModule({
    providers: [
      OrphanImageSweeper,
      { provide: DataSource, useValue: { query } },
      {
        provide: ProductImageStorage,
        useValue: { bucketName: 'product-images', remove },
      },
    ],
  }).compile();
  return { sweeper: moduleRef.get(OrphanImageSweeper), query, remove };
}

describe('OrphanImageSweeper', () => {
  it('borra de Storage los objetos sin fila en assets', async () => {
    const { sweeper, query, remove } = await setup([{ name: 'a/b/c.png' }]);
    await expect(sweeper.sweep()).resolves.toBe(1);
    expect(query).toHaveBeenCalledWith(expect.any(String), [
      'product-images',
      500,
    ]);
    expect(remove).toHaveBeenCalledWith(['a/b/c.png']);
  });

  it('no llama a Storage si no hay huérfanos', async () => {
    const { sweeper, remove } = await setup([]);
    await expect(sweeper.sweep()).resolves.toBe(0);
    expect(remove).not.toHaveBeenCalled();
  });

  it('un fallo de la consulta no tumba el server', async () => {
    const { sweeper, query, remove } = await setup([]);
    query.mockRejectedValueOnce(new Error('sin conexión'));
    await expect(sweeper.sweep()).resolves.toBe(0);
    expect(remove).not.toHaveBeenCalled();
  });
});
