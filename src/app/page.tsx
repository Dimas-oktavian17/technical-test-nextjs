"use client";
;
import { UserModal } from '@/components/modal/UserModal';
import { UserTable } from '../components/tables/UserTable';
import { useUserStore } from '@/lib/stores/userStore';

export default function Page() {
  const {addUser} = useUserStore()
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <h1 className="text-2xl font-semibold text-foreground">Users Manager</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage users and system settings</p>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="space-y-6">
          <UserTable>
            <UserModal onSubmit={addUser} />
          </UserTable>
        </div>
      </main>
    </div>
  );
}
