import React, { useState } from 'react';

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // 這裡可串接後端 API
    setSent(true);
  };

  return (
    <div style={{ maxWidth: 400, margin: 'auto', padding: 32 }}>
      <h2>重設密碼</h2>
      {sent ? (
        <p>請查收您的信箱，依照指示重設密碼。</p>
      ) : (
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="請輸入註冊信箱"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            style={{ width: '100%', padding: 8, marginBottom: 16 }}
            autoComplete="email"
          />
          <button type="submit" style={{ width: '100%' }}>送出</button>
        </form>
      )}
    </div>
  );
};

export default ForgotPassword; 