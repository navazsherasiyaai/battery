import { create } from 'zustand';
import { useOperationsStore } from './useOperationsStore';
import { persist } from 'zustand/middleware';
import { AdminRoleKey, Customer, CustomerAddress, CustomerVehicle } from '@/src/types';
import { MOCK_CUSTOMERS } from '@/src/data/operationsData';
import { generateId } from '@/src/utils/formatters';

interface AuthState {
  isCustomerAuthenticated: boolean;
  customerProfile: Customer;
  activeAdminRole: AdminRoleKey;

  loginDemoCustomer: (identifier?: string, name?: string, mobile?: string) => boolean;
  logoutCustomer: () => void;
  updateCustomerProfile: (
    patch: Partial<Pick<Customer, 'name' | 'email' | 'phone' | 'city' | 'state'>>
  ) => void;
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

      loginDemoCustomer: (identifier = '', name, mobile) => {
        const key = identifier.trim().toLowerCase();
        const ops = useOperationsStore.getState();
        let profile = ops.customers.find((c) => c.email.toLowerCase() === key || c.phone === key);
        if (mobile && (profile || ops.customers.some((c) => c.phone === mobile))) return false;
        if (!profile && mobile && name) {
          profile = {
            id: generateId('cust'),
            name: name.trim(),
            email: key,
            phone: mobile,
            whatsappNumber: mobile,
            whatsappOptIn: false,
            emailOptIn: false,
            joinedAt: new Date().toISOString(),
            city: '',
            state: '',
            vehicles: [],
            addresses: [],
            totalOrders: 0,
            totalSpent: 0,
          };
          useOperationsStore.setState({ customers: [profile, ...ops.customers] });
        }
        if (!profile) return false;
        set({ isCustomerAuthenticated: true, customerProfile: profile });
        return true;
      },

      logoutCustomer: () =>
        set({
          isCustomerAuthenticated: false,
          customerProfile: {
            ...DEFAULT_DEMO_CUSTOMER,
            id: 'guest',
            name: '',
            phone: '',
            email: '',
            whatsappNumber: '',
            city: '',
            state: '',
            addresses: [],
            vehicles: [],
            totalOrders: 0,
            totalSpent: 0,
          },
        }),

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
              ? [newAddr, ...state.customerProfile.addresses.map((a) => ({ ...a, isDefault: false }))]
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

useAuthStore.subscribe(({ customerProfile: p, isCustomerAuthenticated }, previous) => {
  if (!isCustomerAuthenticated || previous.customerProfile.id !== p.id || previous.customerProfile === p)
    return;
  useOperationsStore.setState((s) => ({
    customers: s.customers.map((c) =>
      c.id === p.id
        ? {
            ...c,
            name: p.name,
            email: p.email,
            phone: p.phone,
            city: p.city,
            state: p.state,
            vehicles: p.vehicles,
            addresses: p.addresses,
          }
        : c
    ),
  }));
});
