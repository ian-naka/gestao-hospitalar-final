import mongoose from 'mongoose';

async function main() {
    try {
        const dbUri = process.env.MONGO_URI || 'mongodb://localhost:27017/hospital_db'; // atribui a conexão ao dbUri
        await mongoose.connect(dbUri);
        console.log('Conectamos no MongoDB!');
    } catch (err) {
        console.log(` Erro ao conectar no Mongo: ${err}`);
        process.exit(1); // derruba a aplicação caso não consiga conectar no banco.
    }
}

export default main;