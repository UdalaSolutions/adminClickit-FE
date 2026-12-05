import RequireAuth from '../components/common/RequireAuth';

// The spin page runs real draws, so it needs a signed-in admin too
export default function Layout({ children }) {
	return <RequireAuth>{children}</RequireAuth>;
}
