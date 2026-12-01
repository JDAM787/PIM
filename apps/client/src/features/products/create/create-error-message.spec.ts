import { AxiosError, AxiosHeaders } from 'axios';

import { createErrorMessage } from './create-error-message';

function httpError(status: number, data: unknown): AxiosError {
  const config = { headers: new AxiosHeaders() };
  return new AxiosError('fail', 'ERR', config, null, {
    status,
    statusText: '',
    headers: {},
    config,
    data,
  });
}

describe('createErrorMessage', () => {
  it('muestra el mensaje del server en 400, 404 y 409', () => {
    expect(
      createErrorMessage(
        httpError(400, { message: 'Una variante no puede tener variantes' })
      )
    ).toBe('Una variante no puede tener variantes');
    expect(
      createErrorMessage(httpError(409, { message: 'Ya existe el SKU "A"' }))
    ).toBe('Ya existe el SKU "A"');
  });

  it('une los mensajes de validación cuando llegan como lista', () => {
    expect(
      createErrorMessage(httpError(400, { message: ['uno', 'dos'] }))
    ).toBe('uno. dos');
  });

  it('usa un texto genérico para errores del server o de red', () => {
    expect(createErrorMessage(httpError(500, { message: 'stack' }))).toBe(
      'No pudimos crear el producto. Intenta de nuevo.'
    );
    expect(createErrorMessage(new Error('offline'))).toBe(
      'No pudimos crear el producto. Intenta de nuevo.'
    );
  });
});
