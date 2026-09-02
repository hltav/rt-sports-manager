import { Role } from 'src/generated/prisma/client';
import { toGetUserDTO } from '../../mapper/user.mapper';

describe('toGetUserDTO', () => {
  it('should map user with clientData and address correctly', () => {
    const user: Parameters<typeof toGetUserDTO>[0] = {
      id: 1,
      firstname: 'Hudson',
      lastname: 'Tavares',
      nickname: 'hud',
      email: 'hudson@email.com',
      searchableEmailHash: 'hash-email',
      password: 'hashed-password',
      role: Role.USER,
      isActive: true,
      isSystemOwner: false,
      emailVerifiedAt: null,
      refreshToken: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      clientData: {
        id: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        image: 'profile.png',
        cpf: '12345678900',
        gender: 'male',
        phone: '11999999999',
        userId: 1,
        address: {
          id: 10,
          createdAt: new Date(),
          updatedAt: new Date(),
          direction: 'Rua A',
          houseNumber: '123',
          neighborhood: 'Centro',
          city: 'São Paulo',
          state: 'SP',
          country: 'Brasil',
          clientDataId: 1,
        },
      },
    };

    const result = toGetUserDTO(user);

    expect(result).toEqual({
      id: 1,
      firstname: 'Hudson',
      lastname: 'Tavares',
      nickname: 'hud',
      email: 'hudson@email.com',
      clientData: {
        image: 'profile.png',
        cpf: '12345678900',
        gender: 'male',
        phone: '11999999999',
        address: {
          neighborhood: 'Centro',
          city: 'São Paulo',
          state: 'SP',
          country: 'Brasil',
        },
      },
    });
  });

  it('should map user with clientData and null address correctly', () => {
    const user: Parameters<typeof toGetUserDTO>[0] = {
      id: 2,
      firstname: 'Maria',
      lastname: 'Silva',
      nickname: 'mari',
      email: 'maria@email.com',
      searchableEmailHash: 'hash-email-2',
      password: 'hashed-password-2',
      role: Role.USER,
      isActive: true,
      isSystemOwner: false,
      emailVerifiedAt: null,
      refreshToken: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      clientData: {
        id: 2,
        createdAt: new Date(),
        updatedAt: new Date(),
        image: 'maria.png',
        cpf: '98765432100',
        gender: 'female',
        phone: '11888888888',
        userId: 2,
        address: null,
      },
    };

    const result = toGetUserDTO(user);

    expect(result).toEqual({
      id: 2,
      firstname: 'Maria',
      lastname: 'Silva',
      nickname: 'mari',
      email: 'maria@email.com',
      clientData: {
        image: 'maria.png',
        cpf: '98765432100',
        gender: 'female',
        phone: '11888888888',
        address: null,
      },
    });
  });

  it('should map user with null clientData correctly', () => {
    const user: Parameters<typeof toGetUserDTO>[0] = {
      id: 3,
      firstname: 'Joao',
      lastname: 'Silva',
      nickname: 'jo',
      email: 'joao@email.com',
      searchableEmailHash: 'hash-email-3',
      password: 'hashed-password-3',
      role: Role.USER,
      isActive: true,
      isSystemOwner: false,
      emailVerifiedAt: null,
      refreshToken: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      clientData: null,
    };

    const result = toGetUserDTO(user);

    expect(result).toEqual({
      id: 3,
      firstname: 'Joao',
      lastname: 'Silva',
      nickname: 'jo',
      email: 'joao@email.com',
      clientData: null,
    });
  });
});
