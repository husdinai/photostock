import { useState } from "react";

export const Navigation = () => {
    const [activeTab, setActiveTab] = useState('Главная');
    return (
        <nav className="main-nav">
            <ul>
              <li 
                className={activeTab === 'Главная' ? 'active' : ''}
                onClick={() => setActiveTab('Главная')}
              >
                Главная
              </li>
              <li 
                className={activeTab === 'Подписки' ? 'active' : ''}
                // onClick={() => setActiveTab('Подписки')} 
              >
                Подписки
              </li>
              <li 
                className={activeTab === 'Новое' ? 'active' : ''}
                // onClick={() => setActiveTab('Новое')}
              >
                Новое
              </li>
            </ul>
          </nav>
    )
}