import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { LoginScreen } from './LoginScreen';

async function renderLogin() {
  const handlers = { onLogin: jest.fn(), onContinueWithGoogle: jest.fn(), onCreateAccount: jest.fn(), onForgotPassword: jest.fn() };
  await render(<LoginScreen {...handlers} />);
  return handlers;
}

describe('LoginScreen (Figma "Pagina Inicial", #114)', () => {
  it('signs in with what was typed from the round "Entrar" button', async () => {
    const { onLogin } = await renderLogin();
    const emailField = await screen.findByPlaceholderText('tu@email.com');
    await fireEvent.changeText(emailField, 'ana@x.com');
    await fireEvent.changeText(screen.getByPlaceholderText('••••••••'), 'segredo1');
    await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }));
    expect(onLogin).toHaveBeenCalledWith('ana@x.com', 'segredo1');
  });

  it('opens account creation and password recovery from their buttons', async () => {
    const { onCreateAccount, onForgotPassword } = await renderLogin();
    const createAccount = await screen.findByRole('button', { name: 'Criar conta' });
    await fireEvent.press(createAccount);
    await fireEvent.press(screen.getByRole('button', { name: 'Esqueci-me da password' }));
    expect(onCreateAccount).toHaveBeenCalledTimes(1);
    expect(onForgotPassword).toHaveBeenCalledTimes(1);
  });

  it('shows an error passed in from the sign-in attempt', async () => {
    await render(<LoginScreen onLogin={jest.fn()} onContinueWithGoogle={jest.fn()} onCreateAccount={jest.fn()} onForgotPassword={jest.fn()} error="Email ou password incorretos." />);
    expect(await screen.findByText('Email ou password incorretos.')).toBeTruthy();
  });
});
