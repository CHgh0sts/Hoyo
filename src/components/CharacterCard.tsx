'use client';

import { getElementColor, getElementIconPath } from '@/lib/element-utils';

type CharacterCardProps = {
  name: string;
  icon: string | null;
  level: number | null;
  rarity: number | null;
  element: string | null;
  gameId: number;
  weaponName?: string | null;
  weaponIcon?: string | null;
  constellation?: number | null;
};

export default function CharacterCard({
  name,
  icon,
  level,
  rarity,
  element,
  gameId,
  weaponName,
  weaponIcon,
  constellation,
}: CharacterCardProps) {
  const r = rarity ?? 3;
  const rarityClass = r >= 5 ? 'rarity-5' : r >= 4 ? 'rarity-4' : 'rarity-3';
  const elemColor = getElementColor(element);
  const elemIconPath = getElementIconPath(element, gameId);

  const constText =
    gameId === 2
      ? constellation != null
        ? `C${constellation}`
        : ''
      : gameId === 1 || gameId === 6 || gameId === 8
      ? `E${constellation ?? 0}`
      : '';

  return (
    <div
      className={`char-card ${rarityClass}`}
      style={{ animationDelay: '0s' }}
    >
      <div className="char-card-img-wrap">
        {icon ? (
          <img
            src={icon}
            alt={name}
            loading="lazy"
            className="char-card-img"
          />
        ) : (
          <div className="char-card-img-placeholder">?</div>
        )}
        <div
          className="char-elem"
          style={{
            background: gameId === 2 && elemIconPath ? elemColor : 'rgba(0,0,0,0.45)',
          }}
        >
          {elemIconPath ? (
            <img
              src={elemIconPath}
              alt={element ?? ''}
            />
          ) : (
            <span>◆</span>
          )}
        </div>
        {constText ? (
          <div className="char-const">{constText}</div>
        ) : null}
        <div className="char-lvl">Niv. {level ?? '?'}</div>
      </div>
      <div className="char-card-footer">
        <div className="char-card-name">{name}</div>
      </div>
      <div className="char-card-tooltip">
        <span className="tt-name">{name}</span>
        {rarity ? (
          <span className="tt-stars">{'★'.repeat(rarity)}</span>
        ) : null}
        <span>{element ?? ''}</span>
        <span>Niveau {level ?? '?'}</span>
        {weaponName ? (
          <div className="char-card-tooltip-weapon">
            {weaponIcon ? (
              <img src={weaponIcon} alt="" width={16} height={16} />
            ) : null}
            <span>{weaponName}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
