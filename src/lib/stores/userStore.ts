import { create } from 'zustand';
import { UsersResponse, User } from '@/lib/types/usersType';

interface UserStore {
    users: User[];
    total: number;
    skip: number;
    limit: number;
    loading: boolean;
    error: string | null;
    fetchUsers: (skip?: number, limit?: number) => Promise<void>;
    addUser: (user: User) => void; // Example action for mutating state.
}

export const useUserStore = create<UserStore>((set) => ({
    users: [],
    total: 0,
    skip: 0,
    limit: 10,
    loading: false,
    error: null,
    fetchUsers: async (skip = 10, limit = 10) => {
        set({ loading: true, error: null });
        try {
            const data = await fetch(`https://dummyjson.com/users?limit=${limit}&skip=${skip}`);
            const json: UsersResponse = await data.json();
            set({
                users: json.users,
                total: json.total,
                skip: json.skip,
                limit: json.limit,
                loading: false,
            });
        } catch (err) {
            set({ error: (err as Error).message, loading: false });
        }
    },
    addUser: (user) => set((state) => ({ users: [...state.users, user] })),
}));