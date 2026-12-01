import { MAX_PRODUCT_IMAGE_BYTES } from '@pim/dtos';

import { partitionImageFiles } from './validate-image-files';

function file(name: string, type: string, size = 1024): File {
  const value = new File(['x'], name, { type });
  Object.defineProperty(value, 'size', { value: size });
  return value;
}

describe('partitionImageFiles', () => {
  it('acepta formatos admitidos y descarta el resto con motivo', () => {
    const { accepted, rejected } = partitionImageFiles(
      [
        file('a.png', 'image/png'),
        file('b.pdf', 'application/pdf'),
        file('c.jpg', 'image/jpeg', MAX_PRODUCT_IMAGE_BYTES + 1),
      ],
      10
    );
    expect(accepted.map((item) => item.mimeType)).toEqual(['image/png']);
    expect(rejected).toHaveLength(2);
    expect(rejected[0]).toContain('b.pdf');
    expect(rejected[1]).toContain('10 MB');
  });

  it('no supera los huecos libres del producto', () => {
    const { accepted, rejected } = partitionImageFiles(
      [file('a.png', 'image/png'), file('b.webp', 'image/webp')],
      1
    );
    expect(accepted).toHaveLength(1);
    expect(rejected[0]).toContain('b.webp');
  });
});
