import './pixi/extend'          // register PixiJS JSX elements (side-effect)
import './styles/global.css'
import './styles/pixel-ui.css'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'

ReactDOM.createRoot(document.getElementById('root')!).render(<App />)
