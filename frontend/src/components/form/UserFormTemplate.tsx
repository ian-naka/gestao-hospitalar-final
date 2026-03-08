import type { ChangeEvent, ReactNode } from 'react';
import Input from './Input';

interface UserFormTemplateProps {
  user: any;
  handleChange: (e: ChangeEvent<HTMLInputElement>) => void;
  children?: ReactNode;
}

function UserFormTemplate({ user, handleChange, children }: UserFormTemplateProps) {
  return (
    <>
      <div className="col-span-2">
        <Input
          text="E-mail"
          type="email"
          name="email"
          placeholder="seu@email.com"
          handleOnChange={handleChange}
          value={user.email || ''}
        />
      </div>

      <div>
        <Input
          text="Telefone"
          type="text"
          name="phone"
          placeholder="(00) 00000-0000"
          handleOnChange={handleChange}
          value={user.phone || ''}
          maxLength={15}
        />
      </div>

      {children}

      <div className="col-span-2 mt-4 mb-2">
        <hr className="border-gray-100 mb-4" />
        <h3 className="text-lg font-semibold text-gray-700">Alterar Senha (Opcional)</h3>
      </div>

      <div>
        <Input
          text="Nova Senha"
          type="password"
          name="password"
          placeholder="Mínimo 6 caracteres"
          handleOnChange={handleChange}
          value={user.password || ''}
        />
      </div>

      <div>
        <Input
          text="Confirmar Senha"
          type="password"
          name="confirmpassword"
          placeholder="Repita a nova senha"
          handleOnChange={handleChange}
          value={user.confirmpassword || ''}
        />
      </div>
    </>
  );
}

export default UserFormTemplate;
