import { useState } from 'react';
import './App.css';
import ItemsList from './components/ItemsList';
import MoviesList from './components/MoviesList';
import MovieSearch from './components/MovieSearch';
import Requirements from './components/Requirements';

function App() {
  const [activeTab, setActiveTab] = useState('people');

  return (
    <div className="App">
      <header>
        <h1>🎬 Movie Cast & Crew Rating System</h1>
        <nav>
          <button 
            className={activeTab === 'people' ? 'active' : ''} 
            onClick={() => setActiveTab('people')}
          >
            People
          </button>
          <button 
            className={activeTab === 'movies' ? 'active' : ''} 
            onClick={() => setActiveTab('movies')}
          >
            My Movies
          </button>
          <button 
            className={activeTab === 'search' ? 'active' : ''} 
            onClick={() => setActiveTab('search')}
          >
            Add Movie
          </button>
          <button 
            className={activeTab === 'requirements' ? 'active' : ''} 
            onClick={() => setActiveTab('requirements')}
          >
            Requirements
          </button>
        </nav>
      </header>

      <main>
        {activeTab === 'people' && <ItemsList />}
        {activeTab === 'movies' && <MoviesList />}
        {activeTab === 'search' && <MovieSearch />}
        {activeTab === 'requirements' && <Requirements />}
      </main>
    </div>
  );
}

export default App;