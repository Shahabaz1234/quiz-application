import React,{ useState, useEffect } from 'react';
import { createQuestionnaire, getAllQuestionnaires, deleteQuestionnaire } from '../../services/api';

const CreateQuestionnaire = () => {
  const [questionnaires, setQuestionnaires] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    questionnaireName: '',
    question: '',
    points: 1,
    category: '',
    status: 'active',
    answerOptions: ['', '', '', ''],
    correctAnswer: ''
  });
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchQuestionnaires();
  }, []);

  const fetchQuestionnaires = async () => {
    try {
      const { data } = await getAllQuestionnaires();
      setQuestionnaires(data);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to fetch questionnaires' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validOptions = formData.answerOptions.filter(opt => opt.trim() !== '');
    if (validOptions.length < 2) {
      setMessage({ type: 'error', text: 'Please provide at least 2 answer options' });
      return;
    }

    if (!formData.correctAnswer) {
      setMessage({ type: 'error', text: 'Please select the correct answer' });
      return;
    }

    try {
      await createQuestionnaire({ ...formData, answerOptions: validOptions });
      setMessage({ type: 'success', text: 'Questionnaire created successfully!' });
      setFormData({
        questionnaireName: '',
        question: '',
        points: 1,
        category: '',
        status: 'active',
        answerOptions: ['', '', '', ''],
        correctAnswer: ''
      });
      setShowForm(false);
      fetchQuestionnaires();
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to create questionnaire' });
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this question?')) {
      try {
        await deleteQuestionnaire(id);
        setMessage({ type: 'success', text: 'Question deleted successfully!' });
        fetchQuestionnaires();
      } catch (error) {
        setMessage({ type: 'error', text: 'Failed to delete question' });
      }
    }
  };

  const updateOption = (index, value) => {
    const newOptions = [...formData.answerOptions];
    newOptions[index] = value;
    setFormData({ ...formData, answerOptions: newOptions });
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h2 style={{ margin: 0, color: '#333' }}>Questionnaire Management</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{ background: '#667eea', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '5px', cursor: 'pointer', fontWeight: '600' }}
        >
          {showForm ? 'Cancel' : '+ Add New Question'}
        </button>
      </div>

      {message.text && (
        <div style={{ padding: '12px', borderRadius: '5px', marginBottom: '20px', background: message.type === 'success' ? '#d4edda' : '#f8d7da', color: message.type === 'success' ? '#155724' : '#721c24', border: `1px solid ${message.type === 'success' ? '#c3e6cb' : '#f5c6cb'}` }}>
          {message.text}
        </div>
      )}

      {showForm && (
        <div style={{ background: 'white', padding: '30px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', marginBottom: '30px' }}>
          <h3 style={{ marginTop: 0, color: '#333' }}>Add New Question</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', color: '#555', fontWeight: '500' }}>Questionnaire Name *</label>
                <input
                  type="text"
                  value={formData.questionnaireName}
                  onChange={(e) => setFormData({ ...formData, questionnaireName: e.target.value })}
                  required
                  placeholder="e.g., Health & Nutrition Quiz"
                  style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '5px', color: '#555', fontWeight: '500' }}>Question *</label>
                <textarea
                  value={formData.question}
                  onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                  required
                  rows="3"
                  placeholder="Enter your question here"
                  style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', color: '#555', fontWeight: '500' }}>Points *</label>
                  <input
                    type="number"
                    value={formData.points}
                    onChange={(e) => setFormData({ ...formData, points: parseInt(e.target.value) })}
                    required
                    min="1"
                    style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', color: '#555', fontWeight: '500' }}>Category *</label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
                    placeholder="e.g., Nutrition"
                    style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', color: '#555', fontWeight: '500' }}>Status *</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '10px', color: '#555', fontWeight: '500' }}>Answer Options * (Minimum 2)</label>
                {formData.answerOptions.map((option, index) => (
                  <input
                    key={index}
                    type="text"
                    value={option}
                    onChange={(e) => updateOption(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', marginBottom: '10px' }}
                  />
                ))}
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', color: '#555', fontWeight: '500' }}>Correct Answer *</label>
                <select
                  value={formData.correctAnswer}
                  onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                  required
                  style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}
                >
                  <option value="">Select correct answer</option>
                  {formData.answerOptions.filter(opt => opt.trim() !== '').map((option, index) => (
                    <option key={index} value={option}>{option}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              style={{ marginTop: '20px', background: '#667eea', color: 'white', border: 'none', padding: '12px 30px', borderRadius: '5px', cursor: 'pointer', fontWeight: '600' }}
            >
              Create Question
            </button>
          </form>
        </div>
      )}

      <div style={{ background: 'white', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', padding: '20px' }}>
        <h3 style={{ marginTop: 0, color: '#333' }}>All Questions ({questionnaires.length})</h3>
        {questionnaires.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#999' }}>
            No questions found. Create your first question!
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '15px' }}>
            {questionnaires.map((q) => (
              <div key={q._id} style={{ border: '1px solid #e0e0e0', borderRadius: '8px', padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                      <span style={{ background: '#e3f2fd', color: '#1976d2', padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '600' }}>
                        {q.questionnaireName}
                      </span>
                      <span style={{ background: '#f3e5f5', color: '#7b1fa2', padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '600' }}>
                        {q.category}
                      </span>
                      <span style={{ background: q.status === 'active' ? '#d4edda' : '#f8d7da', color: q.status === 'active' ? '#155724' : '#721c24', padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '600' }}>
                        {q.status}
                      </span>
                      <span style={{ background: '#fff3cd', color: '#856404', padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '600' }}>
                        {q.points} points
                      </span>
                    </div>
                    <h4 style={{ margin: '10px 0', color: '#333', fontSize: '16px' }}>{q.question}</h4>
                    <div style={{ marginTop: '15px' }}>
                      <strong style={{ color: '#555', fontSize: '14px' }}>Options:</strong>
                      <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
                        {q.answerOptions.map((option, idx) => (
                          <li key={idx} style={{ color: option === q.correctAnswer ? '#28a745' : '#666', fontWeight: option === q.correctAnswer ? '600' : 'normal', marginBottom: '5px' }}>
                            {option} {option === q.correctAnswer && '✓'}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(q._id)}
                    style={{ background: '#dc3545', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '5px', cursor: 'pointer', fontSize: '14px' }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateQuestionnaire;