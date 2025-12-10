import React from 'react';

const Navbar: React.FC = () => {
    return (
        <nav className="navbar">
            <div className="navbar-brand">
                <div className="logo-icon">AI</div>
                <div>
                    <h1 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, lineHeight: 1 }}>Data Insight</h1>
                    <p style={{ fontSize: '0.75rem', margin: 0, opacity: 0.6, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Enterprise Edition</p>
                </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span className="badge" style={{
                    padding: '0.25rem 0.75rem',
                    borderRadius: '99px',
                    background: 'rgba(99, 102, 241, 0.1)',
                    color: '#6366f1',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    border: '1px solid rgba(99, 102, 241, 0.2)'
                }}>
                    v2.0 Beta
                </span>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#374151', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>
                    S
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
