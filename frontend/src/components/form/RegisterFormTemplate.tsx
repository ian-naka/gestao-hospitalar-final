import type { ChangeEvent, ReactNode } from 'react';
import Input from './Input';

interface RegisterFormTemplateProps {
  user: any;
  handleChange: (e: ChangeEvent<HTMLInputElement>) => void;
  children?: ReactNode;
}

function RegisterFormTemplate({ user, handleChange, children }: RegisterFormTemplateProps) {
  return (
    <>
      <div className="col-span-2">
        <Input
          text="Nome Completo"
          type="text"
          name="name"
          placeholder="Digite o nome completo"
          handleOnChange={handleChange}
          value={user.name || ''}
          maxLength={125}
        />
      </div>

      <div>
        <Input
          text="CPF"
          type="text"
          name="cpf"
          placeholder="000.000.000-00"
          handleOnChange={handleChange}
          value={user.cpf || ''}
          maxLength={14}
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

      <div className="col-span-2 md:col-span-1">
        <Input
          text="E-mail"
          type="email"
          name="email"
          placeholder="email@exemplo.com"
          handleOnChange={handleChange}
          value={user.email || ''}
          maxLength={100}
        />
      </div>

      {children}

      <div className="col-span-2 mt-4 mb-2">
        <hr className="border-gray-100 mb-4" />
        <h3 className="text-lg font-semibold text-gray-700">Acesso ao Sistema</h3>
      </div>

      <div>
        <Input
          text="Senha Inicial"
          type="password"
          name="password"
          placeholder="Mínimo 6 caracteres"
          handleOnChange={handleChange}
          value={user.password || ''}
          maxLength={50}
        />
      </div>

      <div>
        <Input
          text="Confirmar Senha"
          type="password"
          name="confirmpassword"
          placeholder="Repita a senha"
          handleOnChange={handleChange}
          value={user.confirmpassword || ''}
          maxLength={50}
        />
      </div>
    </>
  );
}

export default RegisterFormTemplate;
