"use client";
;
import { UserModal } from '@/components/modal/UserModal';
import { UserTable } from '../components/tables/UserTable';
import { useUserStore } from '@/lib/stores/userStore';

export default function Page() {
  const {addUser} = useUserStore()
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
        <UserTable>
          <UserModal onSubmit={addUser} />
        </UserTable>
    
      </main>
    </div>
  );
}
