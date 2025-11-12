import { useState } from "react";

export const Navigation = (props) => {
    const {activeTab, onTabClick} = props
    return (
        <nav className="main-nav">
            <ul>
              <li 
                className={activeTab === 'Главная' ? 'active' : ''}
                onClick={() => onTabClick('Главная')}
              >
                Главная
              </li>
              <li 
                className={activeTab === 'Подписки' ? 'active' : ''}
                onClick={() => onTabClick('Подписки')} 
              >
                Подписки
              </li>
              <li 
                className={activeTab === 'Новое' ? 'active' : ''}
                onClick={() => onTabClick('Новое')}
              >
                Новое
              </li>
            </ul>
          </nav>
    )
}