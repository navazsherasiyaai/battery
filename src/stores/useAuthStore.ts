import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AdminRoleKey, Customer, CustomerAddress, CustomerVehicle } from '@/src/types';
import { MOCK_CUSTOMERS } from '@/src/data/operationsData';
import { generateId } from '@/src/utils/formatters';

interface AuthState {
  isCustomerAuthenticated: boolean;
  customerProfile: Customer;
  activeAdminRole: AdminRoleKey;

  loginDemoCustomer: (emailOrPhone?: string, name?: string) => void;
  logoutCustomer: () => void;
  updateCustomerProfile: (patch: Partial<Pick<Customer, 'name' | 'email' | 'phone' | 'city' | 'state'>>) => void;
  addCustomerVehicle: (vehicle: Omit<CustomerVehicle, 'id'>) => void;
  removeCustomerVehicle: (id: string) => void;
  addCustomerAddress: (address: Omit<CustomerAddress, 'id'>) => void;
  removeCustomerAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;

  setAdminRole: (role: AdminRoleKey) => void;
  resetAuth: () => void;
}

const DEFAULT_DEMO_CUSTOMER = MOCK_CUSTOMERS[0];

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isCustomerAuthenticated: true,
      customerProfile: DEFAULT_DEMO_CUSTOMER,
      activeAdminRole: 'super_admin',

      loginDemoCustomer: (emailOrPhone, name) => {
        set((state) => ({
          isCustomerAuthenticated: true,
          customerProfile: {
            ...state.customerProfile,
            name: name || state.customerProfile.name,
            email:
              emailOrPhone && emailOrPhone.includes('@')
                ? emailOrPhone
                : state.customerProfile.email,
            phone:
              emailOrPhone && !emailOrPhone.includes('@')
                ? emailOrPhone
                : state.customerProfile.phone,
          },
        }));
      },

      logoutCustomer: () => set({ isCustomerAuthenticated: false }),

      updateCustomerProfile: (patch) => {
        set((state) => ({
          customerProfile: { ...state.customerProfile, ...patch },
        }));
      },

      addCustomerVehicle: (vehicle) => {
        set((state) => ({
          customerProfile: {
            ...state.customerProfile,
            vehicles: [
              ...state.customerProfile.vehicles,
              { ...vehicle, id: generateId('veh').toLowerCase() },
            ],
          },
        }));
      },

      removeCustomerVehicle: (id) => {
        set((state) => ({
          customerProfile: {
            ...state.customerProfile,
            vehicles: state.customerProfile.vehicles.filter((v) => v.id !== id),
          },
        }));
      },

      addCustomerAddress: (address) => {
        const newAddr: CustomerAddress = { ...address, id: generateId('addr').toLowerCase() };
        set((state) => ({
          customerProfile: {
            ...state.customerProfile,
            addresses: address.isDefault
              ? [
                  newAddr,
                  ...state.customerProfile.addresses.map((a) => ({ ...a, isDefault: false })),
                ]
              : [...state.customerProfile.addresses, newAddr],
          },
        }));
      },

      removeCustomerAddress: (id) => {
        set((state) => ({
          customerProfile: {
            ...state.customerProfile,
            addresses: state.customerProfile.addresses.filter((a) => a.id !== id),
          },
        }));
      },

      setDefaultAddress: (id) => {
        set((state) => ({
          customerProfile: {
            ...state.customerProfile,
            addresses: state.customerProfile.addresses.map((a) => ({
              ...a,
              isDefault: a.id === id,
            })),
          },
        }));
      },

      setAdminRole: (role) => set({ activeAdminRole: role }),

      resetAuth: () =>
        set({
          isCustomerAuthenticated: true,
          customerProfile: DEFAULT_DEMO_CUSTOMER,
          activeAdminRole: 'super_admin',
        }),
    }),
    {
      name: 'voltora-auth-store-v1',
    }
  )
);
