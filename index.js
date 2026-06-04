const { Client, GatewayIntentBits, PermissionsBitField, SlashCommandBuilder, REST, Routes } = require('discord.js');

const TOKEN = process.env.TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

client.once('ready', () => {
    console.log(`Logat ca ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    if (interaction.commandName === 'syncrole') {
        const role = interaction.options.getRole('rol');
        const category = interaction.options.getChannel('categorie');

        const overwrite = category.permissionOverwrites.cache.get(role.id);

        if (!overwrite) {
            return interaction.reply({
                content: 'Rolul nu are permisiuni setate in categoria sursa.',
                ephemeral: true
            });
        }

        await interaction.reply('Copiez permisiunile...');

        const categories = interaction.guild.channels.cache.filter(
            ch => ch.type === 4
        );

        for (const cat of categories.values()) {
            await cat.permissionOverwrites.set([
                ...cat.permissionOverwrites.cache.filter(o => o.id !== role.id).values(),
                {
                    id: role.id,
                    allow: overwrite.allow.bitfield,
                    deny: overwrite.deny.bitfield
                }
            ]);
        }

        await interaction.editReply('Permisiunile au fost sincronizate pe toate categoriile.');
    }
});

client.login(TOKEN);

(async () => {
    const commands = [
        new SlashCommandBuilder()
            .setName('syncrole')
            .setDescription('Copiaza permisiunile unui rol pe toate categoriile')
            .addRoleOption(option =>
                option.setName('rol')
                    .setDescription('Rolul')
                    .setRequired(true))
            .addChannelOption(option =>
                option.setName('categorie')
                    .setDescription('Categoria sursa')
                    .setRequired(true))
            .toJSON()
    ];

    const rest = new REST({ version: '10' }).setToken(TOKEN);

    try {
        await rest.put(
            Routes.applicationCommands(CLIENT_ID),
            { body: commands }
        );
        console.log('Comenzile slash au fost inregistrate.');
    } catch (error) {
        console.error(error);
    }
})();
