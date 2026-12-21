import type { Shot } from '../content';
import { Engraved } from './Engraved';

/** Captura de escritorio con la del celular adelante, sin fondo: se apoya sobre lo que haya detrás. */
export function Devices({ shot, eager = false }: { shot: Shot; eager?: boolean }) {
  const [desk, phone] = shot.full ?? [];
  const load = eager ? 'eager' : 'lazy';
  // La de la entrada se muestra directo: ya viene animada con la página
  const Img = eager ? 'img' : Engraved;
  return (
    <span className="devices">
      <Img className="dv-desk" src={desk} alt="" loading={load} decoding="async" width={1906} height={982} />
      {phone && <Img className="dv-phone" src={phone} alt="" loading={load} decoding="async" width={401} height={810} />}
    </span>
  );
}
