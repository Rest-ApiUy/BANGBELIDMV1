import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import Link from "next/link";
import LogoutButton from "./LogoutButton";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  let profileData = null;
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${session?.user?.accessToken}`,
        'Accept': 'application/json'
      },
      cache: 'no-store'
    });
    
    if (res.ok) {
      const json = await res.json();
      profileData = json.data;
    }
  } catch (e) {
    console.error('Failed to fetch profile', e);
  }

  const balance = profileData?.balance || 0;
  // Format balance to Rupiah/BTOKEN
  const formattedBalance = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(balance);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="bg-dark-card p-8 rounded-2xl border border-gray-800 shadow-2xl max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-800">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-gradient-to-r from-primary to-blue-600 flex items-center justify-center text-black text-4xl font-bold shadow-lg">
              {(session.user?.name || "U")[0]}
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-white mb-1">{session.user?.name}</h1>
              <span className="bg-dark-card text-primary px-3 py-1 rounded-full text-xs font-semibold border border-gray-700">
                {session.user?.role || profileData?.role || "Member"}
              </span>
            </div>
          </div>
          <LogoutButton />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-dark-card p-6 rounded-xl border border-gray-700">
            <h3 className="text-gray-400 text-sm font-medium mb-1">Total Transaksi</h3>
            <p className="text-3xl font-bold text-white">{profileData?.total_transactions || 0}</p>
          </div>
          <div className="bg-dark-card p-6 rounded-xl border border-gray-700">
            <div className="flex items-center gap-3 mb-2">
              <img src="/btoken.png" alt="DM-Credits" className="w-8 h-8 drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
              <h3 className="text-gray-400 text-lg font-bold tracking-wider uppercase">DM-Credits</h3>
            </div>
            <div className="flex items-center gap-3 mt-2">
              <p className="text-3xl font-bold text-white">{formattedBalance}</p>
              <Link 
                href="/dashboard/topup" 
                className="flex items-center justify-center w-8 h-8 rounded-full bg-cyan-500 text-white border-[2px] border-white shadow-[0_0_10px_rgba(6,182,212,0.4)] hover:scale-110 hover:bg-cyan-400 transition-all duration-300"
                title="Top Up Saldo DM-Credits"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 font-bold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              </Link>
            </div>
          </div>
          <div className="bg-dark-card p-6 rounded-xl border border-gray-700">
            <h3 className="text-gray-400 text-sm font-medium mb-1">Level Akun</h3>
            <p className="text-3xl font-bold text-primary">{session.user?.role || profileData?.role || "Member"}</p>
          </div>
        </div>

        {/* Order Status Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          <div className="bg-yellow-500/10 p-5 rounded-xl border border-yellow-500/20 flex flex-col items-center justify-center hover:bg-yellow-500/20 hover:border-yellow-500/50 transition-all duration-300">
            <span className="text-4xl font-extrabold text-yellow-500 mb-2 drop-shadow-[0_0_8px_rgba(234,179,8,0.4)]">{profileData?.order_stats?.menunggu || 0}</span>
            <span className="text-yellow-200/70 text-xs font-bold uppercase tracking-widest">Menunggu</span>
          </div>
          <div className="bg-blue-500/10 p-5 rounded-xl border border-blue-500/20 flex flex-col items-center justify-center hover:bg-blue-500/20 hover:border-blue-500/50 transition-all duration-300">
            <span className="text-4xl font-extrabold text-blue-500 mb-2 drop-shadow-[0_0_8px_rgba(59,130,246,0.4)]">{profileData?.order_stats?.proses || 0}</span>
            <span className="text-blue-200/70 text-xs font-bold uppercase tracking-widest">Dalam Proses</span>
          </div>
          <div className="bg-green-500/10 p-5 rounded-xl border border-green-500/20 flex flex-col items-center justify-center hover:bg-green-500/20 hover:border-green-500/50 transition-all duration-300">
            <span className="text-4xl font-extrabold text-green-500 mb-2 drop-shadow-[0_0_8px_rgba(34,197,94,0.4)]">{profileData?.order_stats?.sukses || 0}</span>
            <span className="text-green-200/70 text-xs font-bold uppercase tracking-widest">Sukses</span>
          </div>
          <div className="bg-red-500/10 p-5 rounded-xl border border-red-500/20 flex flex-col items-center justify-center hover:bg-red-500/20 hover:border-red-500/50 transition-all duration-300">
            <span className="text-4xl font-extrabold text-red-500 mb-2 drop-shadow-[0_0_8px_rgba(239,68,68,0.4)]">{profileData?.order_stats?.gagal || 0}</span>
            <span className="text-red-200/70 text-xs font-bold uppercase tracking-widest">Gagal</span>
          </div>
        </div>



        <div className="mt-12">
          <h2 className="text-xl font-bold text-white mb-4">Riwayat Transaksi Terakhir</h2>
          <div className="bg-dark-card rounded-xl border border-gray-700 overflow-hidden">
            {profileData?.recent_transactions && profileData.recent_transactions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-800/50 text-gray-400 font-medium">
                    <tr>
                      <th className="px-6 py-4">Invoice</th>
                      <th className="px-6 py-4">Produk</th>
                      <th className="px-6 py-4">Harga</th>
                      <th className="px-6 py-4">Status Pembayaran</th>
                      <th className="px-6 py-4">Status Topup</th>
                      <th className="px-6 py-4 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {profileData.recent_transactions.map((tx: any) => (
                      <tr key={tx.id} className="hover:bg-gray-800/30 transition-colors">
                        <td className="px-6 py-4 font-mono">
                          <Link href={`/invoice/${tx.order_id}`} className="text-primary hover:text-white hover:underline transition-all">
                            {tx.order_id}
                          </Link>
                        </td>
                        <td className="px-6 py-4 text-white">{tx.produk || 'Topup'}</td>
                        <td className="px-6 py-4 text-gray-300">Rp {parseFloat(tx.total_pembayaran || "0").toLocaleString('id-ID')}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 text-[10px] uppercase font-bold rounded ${
                            tx.status_pembayaran === 'Paid' ? 'bg-green-500/10 text-green-500' :
                            tx.status_pembayaran === 'Unpaid' ? 'bg-yellow-500/10 text-yellow-500' :
                            'bg-red-500/10 text-red-500'
                          }`}>
                            {tx.status_pembayaran}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 text-[10px] uppercase font-bold rounded ${
                            tx.status_pembelian === 'Sukses' ? 'bg-green-500/10 text-green-500' :
                            (tx.status_pembelian === 'Pending' || tx.status_pembelian === 'Proses') ? 'bg-blue-500/10 text-blue-500' :
                            'bg-red-500/10 text-red-500'
                          }`}>
                            {tx.status_pembelian}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <Link href={`/invoice/${tx.order_id}`} className="inline-flex items-center justify-center bg-primary/20 border border-primary/50 hover:bg-primary hover:text-black text-primary hover:shadow-[0_0_15px_rgba(255,215,0,0.5)] px-4 py-1.5 rounded-full text-[11px] font-extrabold tracking-wider transition-all duration-300">
                            CEK DETAIL
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center text-gray-500">
                Belum ada transaksi yang dilakukan.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}