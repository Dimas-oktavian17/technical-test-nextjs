import { create } from 'zustand';
import { UsersResponse, User } from '@/lib/types/usersType';
import axios from 'axios';

interface UserStore {
    users: User[];
    total: number;
    skip: number;
    limit: number;
    loading: boolean;
    error: string | null;
    fetchUsers: (skip?: number, limit?: number) => Promise<void>;
    addUser: (user: User) => void; // Example action for mutating state.
    nextPage: () => void;
    prevPage: () => void;
}

export const useUserStore = create<UserStore>((set,get) => ({
    users: [],
    total: 0,
    skip: 0,
    limit: 10,
    loading: false,
    error: null,
    fetchUsers: async (skip = 10, limit = 10) => {
        set({ loading: true, error: null });
        try {
            const data = await axios.get(`https://dummyjson.com/users?limit=${limit}&skip=${skip}`);
            const json: UsersResponse = await data.data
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
    addUser: (user) => set((state) => ({ users: [user, ...state.users], total: state.total + 1 })),
    nextPage: () => {
        const { skip, limit, total } = get();
        if (skip + limit < total) {
            set({ skip: skip + limit });
            get().fetchUsers(skip + limit, limit);
        }
    },
    prevPage: () => {
        const { skip, limit } = get();
        if (skip >= limit) {
            set({ skip: skip - limit });
            get().fetchUsers(skip - limit, limit);
        }
    },
}));