import { savedCouponNotice } from './savedCouponNotice';

describe('savedCouponNotice', () => {
  it('only claims an e-mail that left', () => {
    expect(savedCouponNotice({}, 'Cupom criado')).toEqual(['Cupom criado', undefined, 'success']);
    expect(savedCouponNotice({ emailSent: true }, 'Cupom criado')[1]).toBe('O cliente foi avisado por e-mail.');
    expect(savedCouponNotice({ emailSent: false }, 'Cupom criado')[2]).toBe('warning');
  });
});
