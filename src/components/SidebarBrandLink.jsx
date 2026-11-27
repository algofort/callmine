'use client';

import { Link } from '@/lib/page-router';
import CalloraLogo from '@/components/CalloraLogo';

export default function SidebarBrandLink({ href, ariaLabel }) {
    // The dashboard sidebar remains navy in both themes, so use the white wordmark.
    return <Link href={href} className="flex min-w-0 flex-1 items-center" aria-label={`Callora — ${ariaLabel}`}>
        <CalloraLogo variant="dark" className="max-w-[11rem] object-contain object-left" />
    </Link>;
}
