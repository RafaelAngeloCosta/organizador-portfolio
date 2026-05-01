import http from 'k6/http';
import { check, group, sleep } from 'k6';

export let options = {
    stages: [
        { duration: '5s', target: 5 },
        { duration: '10s', target: 10 },
        { duration: '5s', target: 0 },
    ],
};

const BASE_URL = 'http://localhost:3000';

function randomEmail() {
    return `user_${Math.floor(Math.random() * 1e8)}@test.com`;
}

export default function () {
    group('Cadastro de usuário - Performance Principal', function () {
        // Cadastro válido
        let res = http.post(`${BASE_URL}/api/auth/register`, JSON.stringify({
            name: 'Usuário K6',
            email: randomEmail(),
            password: '123456',
        }), { headers: { 'Content-Type': 'application/json' } });
        check(res, {
            'status 201': (r) => r.status === 201,
            'success true': (r) => r.json('success') === true,
        });
        sleep(0.5);
    });

    group('Cadastro de usuário - Erros comuns', function () {
        // Sem name
        let res = http.post(`${BASE_URL}/api/auth/register`, JSON.stringify({
            email: randomEmail(),
            password: '123456',
        }), { headers: { 'Content-Type': 'application/json' } });
        check(res, {
            'status 400': (r) => r.status === 400,
        });
        sleep(0.2);

        // E-mail inválido
        res = http.post(`${BASE_URL}/api/auth/register`, JSON.stringify({
            name: 'Usuário K6',
            email: 'email-invalido',
            password: '123456',
        }), { headers: { 'Content-Type': 'application/json' } });
        check(res, {
            'status 400': (r) => r.status === 400,
        });
        sleep(0.2);

        // Senha curta
        res = http.post(`${BASE_URL}/api/auth/register`, JSON.stringify({
            name: 'Usuário K6',
            email: randomEmail(),
            password: '123',
        }), { headers: { 'Content-Type': 'application/json' } });
        check(res, {
            'status 400': (r) => r.status === 400,
        });
        sleep(0.2);
    });
}