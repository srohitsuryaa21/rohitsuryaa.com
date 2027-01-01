// The table behind the role check, loaded when somebody opens it.
import { points, roles } from '../data/fit';
import type { Lang } from '../i18n/content';

export const getStaticPaths = () => [{ params: { lang: 'en' } }, { params: { lang: 'de' } }];
export const GET = ({ params }: { params: { lang: string } }) => new Response(JSON.stringify({ points: points(params.lang as Lang), roles: roles(params.lang as Lang) }), { headers: { 'content-type': 'application/json; charset=utf-8' } });
